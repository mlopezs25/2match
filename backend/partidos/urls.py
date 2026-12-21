from django.urls import path
from .views import (
    EstadoAPIView,
    CampoListAPIView,
    CampoDetailAPIView,
    PartidoListAPIView,
    PartidoDetailAPIView,
    InscripcionAPIView,
)

urlpatterns = [
    path('', EstadoAPIView.as_view()),
    path('campos/', CampoListAPIView.as_view()),
    path('campos/<int:pk>/', CampoDetailAPIView.as_view()),
    path('partidos/', PartidoListAPIView.as_view()),
    path('partidos/<int:pk>/', PartidoDetailAPIView.as_view()),
    path('partidos/<int:pk>/inscripciones/', InscripcionAPIView.as_view()),
]
