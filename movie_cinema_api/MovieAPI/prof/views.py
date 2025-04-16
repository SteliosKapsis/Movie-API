from rest_framework.views import APIView
from rest_framework.response import Response
from core.models import Booking
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from io import BytesIO
from django.shortcuts import get_object_or_404
import qrcode
from django.views import View
from django.http import JsonResponse
from django.template.loader import render_to_string
from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from django.core.mail import send_mail
from django.utils.html import strip_tags
from rest_framework.authentication import TokenAuthentication
import logging
from django.core.mail import EmailMultiAlternatives



class UserBookingsView(APIView):
    permission_classes = [AllowAny]  # Allow request without default authentication

    def post(self, request):
        token_key = request.data.get("token")  # Extract token from body
        if not token_key:
            return Response({"error": "Authentication token required"}, status=400)

        # Find the user by token
        try:
            token = Token.objects.get(key=token_key)
            user = token.user
        except Token.DoesNotExist:
            return Response({"error": "Invalid token"}, status=401)

        # Fetch the user's bookings (Removed `movie_title`)
        tickets = Booking.objects.filter(user=user).values(
            "booking_number","movie_title", "movie_image", "date", "time", "venue_name", "venue_number", "seat_number"
        )

        return Response(list(tickets), status=200)

class TicketQRCodeView(APIView):
    def get(self, request, booking_number):
        booking = get_object_or_404(Booking, booking_number=booking_number)

        # Formatting ticket info as text
        qr_text = f"""
        🎟 CINEMA TICKET 🎟
        --------------------------
        🎬 Movie: {booking.movie_title}
        📅 Date: {booking.date}
        ⏰ Time: {booking.time}
        📍 Venue: {booking.venue_name} (#{booking.venue_number})
        🪑 Seats: {booking.seat_number}
        --------------------------
        ✨ Scan to verify your ticket! ✨
        """

        # Generate QR Code
        qr = qrcode.make(qr_text)
        response = HttpResponse(content_type="image/png")
        qr.save(response, "PNG")
        return response
    

# Setup logger for better debugging
logger = logging.getLogger(__name__)


class SendTicketEmailView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        print(f"🔹 Incoming headers: {request.headers}")

        user = request.user  # Automatically authenticated via token

        if not user.is_authenticated:
            return Response({"error": "Authentication failed. Invalid token."}, status=401)

        print(f"✅ Authenticated user: {user.name}")

        # Fetch all bookings for the user
        bookings = Booking.objects.filter(user=user)
        if not bookings.exists():
            return Response({"error": "No bookings found for this user"}, status=404)

        # Prepare email context
        context = {
            "user_name": user.name,
            "bookings": bookings,
        }

        # Render the existing email template
        email_html_content = render_to_string("email_ticket.html", context)
        email_plain_content = strip_tags(email_html_content)

        # Generate QR codes for each booking
        qr_images = {}
        for booking in bookings:
            qr_text = f"""
            🎟 CINEMA TICKET 🎟
            --------------------------
            🎬 Movie: {booking.movie_title}
            📅 Date: {booking.date}
            ⏰ Time: {booking.time}
            📍 Venue: {booking.venue_name} (#{booking.venue_number})
            🪑 Seats: {booking.seat_number}
            --------------------------
            ✨ Scan to verify your ticket! ✨
            """

            qr = qrcode.make(qr_text)
            buffer = BytesIO()
            qr.save(buffer, format="PNG")
            qr_images[booking.booking_number] = buffer.getvalue()

        # Send email with QR codes as attachments
        try:
            email = EmailMultiAlternatives(
                subject="🎟 Your Movie Ticket(s) 🎟",
                body=email_plain_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[user.email],
            )
            email.attach_alternative(email_html_content, "text/html")

            # Attach QR codes
            for booking_number, qr_data in qr_images.items():
                email.attach(f"ticket_{booking_number}.png", qr_data, "image/png")

            email.send()
            print("✅ Email sent successfully")
            return Response({"message": "Email sent successfully!"}, status=200)
        except Exception as e:
            print(f"❌ Error sending email: {str(e)}")
            return Response({"error": f"Failed to send email: {str(e)}"}, status=500)