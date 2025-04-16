from rest_framework import serializers
from core.models import Booking
from core.models import Venue
from rest_framework import serializers
from core.models import Booking

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            "booking_number", 
            "seat_number", 
            "venue_name", 
            "venue_number", 
            "date", 
            "time",
            "movie_title",   
            "movie_image"    
        ]
        extra_kwargs = {"user": {"read_only": True}}  # Prevent user modification

    def create(self, validated_data):
        request_user = self.context.get("user")  # Get user from context

        if not request_user or not request_user.is_authenticated:
            print("Error: User is not authenticated!")
            raise serializers.ValidationError("User is not authenticated")

        venue_number = validated_data.get("venue_number")
        seat_count = len(validated_data.get("seat_number").split(","))  # Count booked seats

        print(f"🔹 Looking for Venue with Room Number: {venue_number}")

        try:
            venue = Venue.objects.get(room_number=venue_number)
            print(f"Found Venue: {venue.room_name} (Room Number {venue.room_number})")
        except Venue.DoesNotExist:
            print(f"Venue Not Found for Room Number: {venue_number}")
            raise serializers.ValidationError("Venue not found")

        # Check available seats
        if venue.available_seats < seat_count:
            print("Not enough seats available!")
            raise serializers.ValidationError("Not enough available seats in this venue")

        # Reduce the available seats
        venue.available_seats -= seat_count
        venue.save()

        # Extract movie details safely
        movie_title = validated_data.pop("movie_title", "Unknown Movie")  # ✅ Remove from validated_data
        movie_image = validated_data.pop("movie_image", "/icons/default-movie.jpg")  # ✅ Remove from validated_data

        # Create booking with correct user and extracted movie data
        booking = Booking.objects.create(user=request_user, movie_title=movie_title, movie_image=movie_image, **validated_data)

        print(f"Booking Created: {booking}")
        return booking

