from django.urls import (
    path,
    include,
)


from booking import views

from django.urls import path, include
from .views import BookingView, BookedSeatsView # BookingProfileView



urlpatterns = [
    # Include routes for ViewSets
    path('booking/', BookingView.as_view(), name='booking'),
    # Add APIView endpoints directly
    path('booked/', BookedSeatsView.as_view(), name='booking-user-profile'),
]
