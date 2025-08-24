from django.urls import re_path
from .consumers import CommentsConsumer

app_name = "comments"
urlpatterns = [
    re_path(r'ws/comments/$', CommentsConsumer.as_asgi()),
]
