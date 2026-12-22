package com.tiny_wings.ai;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AiConversationRepository extends JpaRepository<AiConversation, Long> {

    List<AiConversation> findByParentIdOrderByUpdatedAtDescIdDesc(Long parentId);

    Optional<AiConversation> findByIdAndParentId(Long id, Long parentId);
}
