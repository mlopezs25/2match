from django.urls import path
from .views import (
    EstadoAPIView,
    CampoListAPIView,
    CampoDetailAPIView,
    PartidoListAPIView,
    PartidoDetailAPIView,
    InscripcionAPIView,
    MisPartidosAPIView,
)

urlpatterns = [
    path('', EstadoAPIView.as_view()),
    path('campos/', CampoListAPIView.as_view()),
    path('campos/<int:pk>/', CampoDetailAPIView.as_view()),
    path('partidos/', PartidoListAPIView.as_view()),
    path('partidos/<int:pk>/', PartidoDetailAPIView.as_view()),
    path('partidos/<int:pk>/inscripciones/', InscripcionAPIView.as_view()),
    path('usuarios/yo/partidos/', MisPartidosAPIView.as_view()),
]
