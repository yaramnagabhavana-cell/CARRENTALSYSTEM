package com.driveease.user.service;

import com.driveease.user.dto.NotificationDto;
import com.driveease.user.entity.Notification;
import com.driveease.user.entity.User;
import com.driveease.user.exception.ApiException;
import com.driveease.user.repository.NotificationRepository;
import com.driveease.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public List<NotificationDto> getNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(NotificationDto::fromEntity)
                .toList();
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadStatusFalse(userId);
    }

    @Transactional
    public NotificationDto markAsRead(Long notificationId, Long userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ApiException(404, "Notification not found."));
        if (!n.getUserId().equals(userId)) {
            throw new ApiException(403, "You are not authorized to perform this action.");
        }
        n.setReadStatus(true);
        return NotificationDto.fromEntity(notificationRepository.save(n));
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        list.forEach(n -> n.setReadStatus(true));
        notificationRepository.saveAll(list);
    }

    @Transactional
    public NotificationDto createNotification(Long userId, String title, String message, String type) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setTitle(title != null ? title : "DriveEase Update");
        n.setMessage(message);
        n.setNotificationType(type != null ? type : "SYSTEM");
        n.setReadStatus(false);
        return NotificationDto.fromEntity(notificationRepository.save(n));
    }

    @Transactional
    public void notifyAllAdmins(String title, String message, String type) {
        List<User> admins = userRepository.findByRoleOrderByCreatedAtDesc(User.Role.ADMIN);
        for (User admin : admins) {
            createNotification(admin.getUserId(), title, message, type);
        }
    }
}
