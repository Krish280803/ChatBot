package com.chatbot.backend.repository;

import com.chatbot.backend.model.Conversation;
import com.chatbot.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    List<Conversation> findByUserOrderByIdDesc(User user);
}
