from datetime import datetime

from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Campo(models.Model):
    """Campo o pista de fútbol donde se pueden organizar partidos."""

    nombre = models.CharField(max_length=100)
    direccion = models.CharField(max_length=200)
    zona = models.CharField(max_length=50)
    enlace_maps = models.URLField()

    def __str__(self):
        return f"{self.nombre} ({self.zona})"


class Partido(models.Model):
    """Partido que un usuario publica en un campo para que otros se apunten."""

    TIPOS = [
        (5, "Fútbol 5"),
        (7, "Fútbol 7"),
        (11, "Fútbol 11"),
    ]

    creador = models.ForeignKey(User, on_delete=models.CASCADE, related_name="partidos_creados")
    campo = models.ForeignKey(Campo, on_delete=models.PROTECT, related_name="partidos")
    fecha = models.DateField()
    hora = models.TimeField()
    tipo = models.PositiveSmallIntegerField(choices=TIPOS)
    plazas = models.PositiveSmallIntegerField()  # jugadores que pueden apuntarse

    class Meta:
        ordering = ["fecha", "hora"]

    def __str__(self):
        return f"Fútbol {self.tipo} en {self.campo.nombre} ({self.fecha} {self.hora})"

    def plazas_libres(self):
        """Plazas que quedan. No se guardan: se calculan con las inscripciones que hay."""
        return self.plazas - self.inscripciones.count()

    def ha_empezado(self):
        """Dice si la fecha y la hora del partido ya han pasado."""
        momento = timezone.make_aware(datetime.combine(self.fecha, self.hora))
        return momento <= timezone.now()


class Inscripcion(models.Model):
    """Jugador apuntado a un partido."""

    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name="inscripciones")
    partido = models.ForeignKey(Partido, on_delete=models.CASCADE, related_name="inscripciones")
    fecha_inscripcion = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "inscripciones"
        ordering = ["fecha_inscripcion"]
        constraints = [
            # Un usuario no puede estar dos veces en el mismo partido
            models.UniqueConstraint(fields=["usuario", "partido"], name="inscripcion_unica"),
        ]

    def __str__(self):
        return f"{self.usuario.username} en {self.partido}"
