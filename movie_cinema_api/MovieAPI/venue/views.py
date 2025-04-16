from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from core.models import Venue
from .serializers import VenueSerializer
import json
from rest_framework.authtoken.models import Token
import traceback



class VenueBookingView(APIView):
    """
    API view to update the available seats in a venue.
    Requires token authentication.
    """

    def post(self, request, *args, **kwargs):
        print("\n --- New Venue Update Request Received --- ")

        try:
            # Extract seat data
            body = json.loads(request.body)
            venue_number = body.get("venue_number")
            booked_seats = body.get("seat_number", "")

            if not venue_number or not booked_seats:
                print("Missing venue number or seat number in request!")
                return Response({"error": "Missing venue number or seat number"}, status=status.HTTP_400_BAD_REQUEST)

            # Debug Seat Number Format
            print(f"🔹 Received Seat Number: {booked_seats}")  

            # Convert seat string into list
            booked_seat_list = booked_seats.split(",")  # Example: "2-3-5,3-4-5" → ["2-3-5", "3-4-5"]
            seats_booked_count = len(booked_seat_list)  

            print(f"🔹 Booking {seats_booked_count} seats: {booked_seat_list}")  

            # Find venue
            try:
                venue = Venue.objects.get(room_number=venue_number)
                print(f"Found Venue: {venue.room_name} (Room {venue.room_number})")
            except Venue.DoesNotExist:
                print(f"Venue not found for Room Number: {venue_number}")
                return Response({"error": "Venue not found"}, status=status.HTTP_404_NOT_FOUND)

            # Check seat availability
            if venue.available_seats < seats_booked_count:
                print("Not enough seats available in venue!")
                return Response({"error": "Not enough available seats in this venue"}, status=status.HTTP_400_BAD_REQUEST)

            # Update available seats
            venue.available_seats -= seats_booked_count  
            venue.save()

            print(f"Updated Venue: {venue.room_name} | Available Seats: {venue.available_seats}")

            return Response(
                {"message": "Venue updated successfully", "available_seats": venue.available_seats},
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            print("Unexpected Error in VenueUpdateView!")
            print(traceback.format_exc())
            return Response({"error": "Internal server error", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)