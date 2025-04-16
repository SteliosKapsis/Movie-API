from rest_framework.response import Response
from rest_framework import status
from core.models import Booking
from .serializers import BookingSerializer  
from .utils_qr import generate_qr_code
from io import BytesIO
import qrcode
from django.core.mail import EmailMessage
from django.conf import settings
import json
from rest_framework.authtoken.models import Token
from rest_framework.views import APIView
import traceback  



class BookingView(APIView):
    """
    API view to handle booking creation.
    Expects {"token": "your_token"} in the request body instead of headers.
    """

    def post(self, request, *args, **kwargs):
        print("\n🔹 --- New Booking Request Received --- 🔹")

        try:
            # Log raw request body
            print(f"🔹 Raw Request Body: {request.body}")

            # Extract token from request body
            body = json.loads(request.body)
            token_key = body.get("token")
            print(f"🔹 Extracted Token: {token_key}")

        except json.JSONDecodeError:
            print("Invalid JSON format in request body!")
            return Response({"error": "Invalid JSON format"}, status=status.HTTP_400_BAD_REQUEST)

        if not token_key:
            print("Token missing from request body!")
            return Response({"error": "Token is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Strip "Token " prefix if present
            if token_key.startswith("Token "):
                token_key = token_key.replace("Token ", "").strip()
            print(f"🔹 Cleaned Token Key: {token_key}")

            # Validate token and fetch user
            token = Token.objects.get(key=token_key)
            user = token.user  
            print(f"Token is valid for user: {user.email}")

        except Token.DoesNotExist:
            print(f"Token not found in database: {token_key}")
            return Response({"error": "Invalid or expired token"}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            # Log received request data
            print(f"🔹 Received Request Data: {request.data}")

            # Remove token from request data before passing to serializer
            booking_data = request.data.copy()
            booking_data.pop("token", None)  # Remove token field before saving
            
            # Extract movie details
            movie_title = booking_data.get("movie_title", "Unknown Movie")
            movie_image = booking_data.get("movie_image", "/icons/default-movie.jpg")

            # Add movie details to booking data
            booking_data["movie_title"] = movie_title
            booking_data["movie_image"] = movie_image

            print(f"🔹 Processed Booking Data (without token): {booking_data}")

            # Pass user in context explicitly
            serializer = BookingSerializer(data=booking_data, context={"user": user})  # ✅ Pass user in context

            if serializer.is_valid():
                # Save booking
                booking = serializer.save()
                print(f"Booking Created Successfully: {booking}")

                return Response(
                    {
                        "message": "Booking created successfully",
                        "booking": BookingSerializer(booking).data,
                    },
                    status=status.HTTP_201_CREATED,
                )

            else:
                print(f"Serializer Validation Errors: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            # Log any unexpected errors
            print("Unexpected Error in BookingView!")
            print(traceback.format_exc())  # Print full error traceback
            return Response({"error": "Internal server error", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BookedSeatsView(APIView):
    def post(self, request, *args, **kwargs):
        venue_number = request.data.get("venue_number")  
        date = request.data.get("date")

        if not venue_number or not date:
            return Response({"error": "Venue number and date are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Get the booked seats for the given venue and date
        booked_seats = Booking.objects.filter(venue_number=venue_number, date=date).values_list(
            "seat_number", flat=True
        )

        # Convert booked seat strings into a list of individual seats
        booked_seat_list = []
        for seat_group in booked_seats:
            booked_seat_list.extend(seat_group.split(","))

        return Response(
            {"booked_seats": booked_seat_list}, status=status.HTTP_200_OK
        )

