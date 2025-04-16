from django.conf import settings
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin
)
import uuid
from datetime import date, time

class UserManager(BaseUserManager):

    def create_user(self,email, password=None, **extra_fields):
        """Create, save and return a new user."""
        if not email:
            raise ValueError('User must have an email address.')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)

        return user
    
    def create_superuser(self, email, password):
        """Create and return a new superuser."""
        user = self.create_user(email, password)
        user.is_staff = True
        user.is_superuser = True
        user.save(using=self._db)

        return user

class User(AbstractBaseUser, PermissionsMixin):
    """User in the system."""
    email = models.EmailField(max_length=255, unique = True)
    name = models.CharField(max_length= 255)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    objects= UserManager()

    USERNAME_FIELD = 'email'


from django.db import models

from django.db import models

class Venue(models.Model):
    room_name = models.CharField(max_length=255)  # Name of the room
    room_number = models.PositiveIntegerField(unique=True)  # Room number (Unique)
    capacity = models.PositiveIntegerField()  # Maximum number of seats
    available_seats = models.PositiveIntegerField(default=90)  # Remaining available seats

    def __str__(self):
        return f"Room {self.room_number}: {self.room_name} (Available Seats: {self.available_seats})"

    

class Booking(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings')
    booking_number = models.CharField(max_length=36, unique=True, default=uuid.uuid4, editable=False)
    seat_number = models.CharField(max_length=100)
    venue_name = models.CharField(max_length=255)
    venue_number = models.PositiveIntegerField()
    date = models.DateField(default=date.today)
    time = models.TimeField(default=time(19, 0))

    
    movie_title = models.CharField(max_length=255, null=True, blank=True)
    movie_image = models.CharField(max_length=500, null=True, blank=True)

    def __str__(self):
        return f"Booking {self.booking_number} for {self.movie_title or 'Unknown Movie'} ({self.venue_name}, {self.date}, {self.time})"

