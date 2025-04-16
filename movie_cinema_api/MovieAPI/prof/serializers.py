from rest_framework import serializers
from core.models import Booking

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["booking_number","movie_title", "movie_image", "seat_number", "venue_name", "venue_number", "date", "time"]
