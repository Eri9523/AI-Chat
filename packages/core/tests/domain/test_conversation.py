from aichat_core.domain.entities.conversation import ConversationEntity, ConversationStatus


def test_create_starts_active_with_defaults():
    conversation = ConversationEntity.create(user_id="user-1", title="Hello")

    assert conversation.status is ConversationStatus.ACTIVE
    assert conversation.empathy_level == 50
    assert conversation.metadata == {}
    assert conversation.created_at == conversation.updated_at
