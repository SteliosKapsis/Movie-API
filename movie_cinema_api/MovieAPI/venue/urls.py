from django.urls import (
    path,
    include,
)
from .views import VenueBookingView


urlpatterns = [
    path('venue/', VenueBookingView.as_view(), name='venue'),
]