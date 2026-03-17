package com.hotelvista.controller;

import com.hotelvista.entity.ChatMessage;
import com.hotelvista.entity.User;
import com.hotelvista.repository.ChatMessageRepository;
import com.hotelvista.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    private String buildConvId(Long a, Long b) {
        return Math.min(a, b) + "_" + Math.max(a, b);
    }

    // POST /api/chat/send — text message
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@AuthenticationPrincipal UserDetails userDetails,
                                          @RequestBody Map<String, Object> body) {
        User sender = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long receiverId = Long.valueOf(body.get("receiver_id").toString());
        String content = body.get("content") != null ? body.get("content").toString() : null;
        String audioData = body.get("audio_data") != null ? body.get("audio_data").toString() : null;
        String typeStr = body.get("message_type") != null ? body.get("message_type").toString() : "TEXT";

        User receiver = userRepository.findById(receiverId).orElse(null);
        if (receiver == null) return ResponseEntity.notFound().build();

        ChatMessage msg = new ChatMessage();
        msg.setSender(sender);
        msg.setReceiver(receiver);
        msg.setContent(content);
        msg.setAudioData(audioData);
        msg.setMessageType(ChatMessage.MessageType.valueOf(typeStr.toUpperCase()));
        msg.setIsRead(false);
        msg.setConversationId(buildConvId(sender.getId(), receiverId));
        chatMessageRepository.save(msg);

        return ResponseEntity.ok(toMap(msg));
    }

    // GET /api/chat/conversation/:userId
    @GetMapping("/conversation/{userId}")
    public ResponseEntity<?> getConversation(@AuthenticationPrincipal UserDetails userDetails,
                                              @PathVariable Long userId) {
        User me = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String convId = buildConvId(me.getId(), userId);

        List<ChatMessage> msgs = chatMessageRepository.findAllByConversation(convId);

        // Mark as read
        msgs.stream()
            .filter(m -> m.getReceiver().getId().equals(me.getId()) && !m.getIsRead())
            .forEach(m -> { m.setIsRead(true); chatMessageRepository.save(m); });

        return ResponseEntity.ok(msgs.stream().map(this::toMap).collect(Collectors.toList()));
    }

    // GET /api/chat/conversations
    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(@AuthenticationPrincipal UserDetails userDetails) {
        User me = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        List<String> convIds = chatMessageRepository.findConversationsByUser(me.getId());

        List<Map<String, Object>> result = new ArrayList<>();
        for (String convId : convIds) {
            List<ChatMessage> msgs = chatMessageRepository.findAllByConversation(convId);
            if (msgs.isEmpty()) continue;

            ChatMessage last = msgs.get(msgs.size() - 1);
            User other = last.getSender().getId().equals(me.getId()) ? last.getReceiver() : last.getSender();

            long unread = msgs.stream()
                .filter(m -> m.getReceiver().getId().equals(me.getId()) && !m.getIsRead())
                .count();

            Map<String, Object> conv = new HashMap<>();
            conv.put("conversation_id", convId);
            conv.put("other_user_id", other.getId());
            conv.put("other_user_name", other.getFirstName() + " " + other.getLastName());
            conv.put("other_user_role", other.getRole().name().toLowerCase());
            conv.put("last_message", last.getMessageType() == ChatMessage.MessageType.AUDIO ? "🎵 Message audio" : last.getContent());
            conv.put("last_message_time", last.getCreatedAt().toString());
            conv.put("unread_count", unread);
            result.add(conv);
        }

        result.sort((a, b) -> b.get("last_message_time").toString().compareTo(a.get("last_message_time").toString()));
        return ResponseEntity.ok(result);
    }

    // GET /api/chat/unread-count
    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount(@AuthenticationPrincipal UserDetails userDetails) {
        User me = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        long count = chatMessageRepository.countByReceiverIdAndIsReadFalse(me.getId());
        return ResponseEntity.ok(Map.of("unread", count));
    }

    // GET /api/chat/admin-id
    @GetMapping("/admin-id")
    public ResponseEntity<?> getAdminId() {
        return userRepository.findAll().stream()
            .filter(u -> u.getRole() == User.Role.ADMIN)
            .findFirst()
            .map(u -> ResponseEntity.ok(Map.of("admin_id", u.getId(), "admin_name", u.getFirstName() + " " + u.getLastName())))
            .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(ChatMessage m) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", m.getId());
        map.put("sender_id", m.getSender().getId());
        map.put("sender_name", m.getSender().getFirstName() + " " + m.getSender().getLastName());
        map.put("sender_role", m.getSender().getRole().name().toLowerCase());
        map.put("receiver_id", m.getReceiver().getId());
        map.put("receiver_name", m.getReceiver().getFirstName() + " " + m.getReceiver().getLastName());
        map.put("content", m.getContent() != null ? m.getContent() : "");
        map.put("audio_data", m.getAudioData() != null ? m.getAudioData() : "");
        map.put("message_type", m.getMessageType() != null ? m.getMessageType().name().toLowerCase() : "text");        map.put("is_read", m.getIsRead());
        map.put("conversation_id", m.getConversationId());
        map.put("created_at", m.getCreatedAt() != null ? m.getCreatedAt().toString() : "");
        return map;
    }
}
