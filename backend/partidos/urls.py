from django.urls import path
from .views import EstadoAPIView

urlpatterns = [
    path('', EstadoAPIView.as_view()),
]