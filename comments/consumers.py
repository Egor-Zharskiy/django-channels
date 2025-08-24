from channels.generic.websocket import AsyncJsonWebsocketConsumer


class CommentsConsumer(AsyncJsonWebsocketConsumer):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        from .services import get_comments, create_comment
        from .serializers import CommentSerializer

        self.get_comments = get_comments
        self.create_comment = create_comment
        self.CommentSerializer = CommentSerializer

    async def connect(self):
        self.room_group_name = "comments"
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()
        comments = await self.get_comments()

        await self.send_json({
            "type": "update",
            "comments": comments
        })

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive_json(self, content, **kwargs):
        action = content.get("action")
        if action == "create_comment":
            text = content.get("text", None)
            parent = content.get("parent", None)
            created_comment = await self.create_comment(text, parent)

            comments = await self.get_comments()

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "send.comments",
                    "comments": comments
                }
            )

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "send.notification",
                    "comment": created_comment,
                    "sender_channel": self.channel_name
                }
            )
        else:

            await self.send_json({
                "type": "error",
                "message": "Invalid action"
            })

    async def send_comments(self, event):
        await self.send_json({
            "type": "update",
            "comments": event["comments"]
        })

    async def send_notification(self, event):
        if self.channel_name != event.get("sender_channel"):
            await self.send_json({
                "type": "new_comment_notification",
                "message": "Added new comment",
                "comment": event["comment"]
            })
