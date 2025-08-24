from channels.db import database_sync_to_async

from .models import Comment
from .serializers import CommentSerializer


class DBService:
    def __init__(self):
        from .models import Comment
        from .serializers import CommentSerializer


@database_sync_to_async
def create_comment(text, parent_id=None):
    comment = Comment.objects.create(text=text, parent_id=parent_id)
    return CommentSerializer(comment).data


@database_sync_to_async
def get_comment(comment_id: int):
    comment = CommentSerializer(Comment.objects.get(id=comment_id)).data
    return comment


@database_sync_to_async
def get_comments():
    comments = CommentSerializer(Comment.objects.all(), many=True).data
    return list(comments)
