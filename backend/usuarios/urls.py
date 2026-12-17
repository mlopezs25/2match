from django.urls import path
from .views import RegistroAPIView, SesionAPIView

urlpatterns = [
    path('usuarios/', RegistroAPIView.as_view()),
    path('sesion/', SesionAPIView.as_view()),
]
