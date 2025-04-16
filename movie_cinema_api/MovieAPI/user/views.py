from rest_framework import generics, authentication, permissions
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.settings import api_settings
from user.serializers import (UserSerializer, AuthTokenSerializer,GoogleAuthSerializer)
from rest_framework.schemas import AutoSchema
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token
from django.shortcuts import redirect
from urllib.parse import urlencode
import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.authentication import TokenAuthentication



class CreateUserView(generics.CreateAPIView):
    serializer_class = UserSerializer

    def create(self, request, *args, **kwargs):
        # Use serializer to create user
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()  # Save user instance

            # Generate Token for the new user
            token, created = Token.objects.get_or_create(user=user)

            # Return token in JSON response
            return Response(
                {
                    "token": token.key,
                    "user": {
                        "email": user.email,
                        "name": user.name
                    },
                },
                status=status.HTTP_201_CREATED,
            )
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ManageUserView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    authentication_classes = [authentication.TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
    
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token
import json

class VerifyTokenView(APIView):
    """
    Verifies if a given Django token is valid.
    Expects {"token": "your_token"} in the request body.
    """
    def post(self, request):
        try:
            # Parse the request body for the token
            body = json.loads(request.body)
            token_key = body.get("token")
        except json.JSONDecodeError:
            return Response({"error": "Invalid JSON format"}, status=status.HTTP_400_BAD_REQUEST)

        if not token_key:
            return Response({"error": "Token is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if the token exists in the database
        try:
            token = Token.objects.get(key=token_key)
            user = token.user  # Get associated user

            return Response({
                "email": user.email,
                "name": user.name,
                "token": token.key,  # Confirm token is valid
            }, status=status.HTTP_200_OK)

        except Token.DoesNotExist:
            return Response({"error": "Invalid or expired token"}, status=status.HTTP_401_UNAUTHORIZED)




class CreateTokenView(ObtainAuthToken):
    serializer_class = AuthTokenSerializer
    renderer_classes = api_settings.DEFAULT_RENDERER_CLASSES

import os

from django.http import HttpResponse, JsonResponse
from django.shortcuts import render, redirect
from django.views.decorators.csrf import csrf_exempt
from google.oauth2 import id_token
from google.auth.transport import requests
import json
from django.contrib.auth import logout



@csrf_exempt
def sign_in(request):
    if request.session.get("user_data"):  # Check if user is authenticated
        return redirect("http://localhost:3000/movies")  # Redirect to frontend home
    return render(request, "signin.html")  # Otherwise, show the login page

@csrf_exempt
def auth_receiver(request):
    """
    Handles authentication from Google OAuth and stores the user info in Django DB.
    Issues a Django Token Authentication key for future API requests.
    Redirects user to frontend with the token in URL.
    """
    if request.method == "POST":
        token = request.POST.get("credential")  # Try getting token from form-data
        if not token:
            try:
                body_data = json.loads(request.body)  # Try JSON payload
                token = body_data.get("credential")
            except json.JSONDecodeError:
                return JsonResponse({"error": "Invalid JSON data"}, status=400)

        if not token:
            return JsonResponse({"error": "Missing credential"}, status=400)

        try:
            # Verify Google OAuth token
            user_data = id_token.verify_oauth2_token(
                token, requests.Request(), os.environ.get("GOOGLE_OAUTH_CLIENT_ID")
            )
        except ValueError as e:
            return JsonResponse({"error": "Invalid token", "details": str(e)}, status=403)

        email = user_data.get("email")
        name = user_data.get("name")

        if not email:
            return JsonResponse({"error": "Email not available in token"}, status=400)

        # Get or create Django user
        User = get_user_model()
        user, created = User.objects.get_or_create(email=email, defaults={"name": name})

        # Generate or retrieve a Django Token for this user
        token, _ = Token.objects.get_or_create(user=user)

        # Redirect to frontend with token as a URL parameter
        frontend_url = "http://localhost:3000/"
        params = urlencode({"token": token.key})
        return HttpResponseRedirect(f"{frontend_url}?{params}")


from rest_framework.authtoken.models import Token

from django.contrib.auth import logout
from django.http import JsonResponse, HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token

@csrf_exempt  # Allows logout without CSRF token issues
def sign_out(request):
    """
    Signs the user out by clearing session data and revoking the token.
    """
    print("Processing sign-out request...")  # Debugging

    # Clear session and logout
    request.session.flush()  # Clears session completely
    logout(request)  # Django logout function

    # Delete token if user is authenticated
    if request.user.is_authenticated:
        print(f"Logging out user: {request.user.email}")
        Token.objects.filter(user=request.user).delete()  # Remove user token

    # Handle session logout for Google OAuth users
    user_data = request.session.get("user_data")
    if user_data and "email" in user_data:
        User = get_user_model()
        try:
            user = User.objects.get(email=user_data["email"])
            Token.objects.filter(user=user).delete()  # Remove token
            print(f"Token deleted for user: {user.email}")
        except User.DoesNotExist:
            print("User not found, cannot delete token.")

    # Ensure session is completely cleared
    request.session.flush()

    # Redirect to frontend login page
    response = HttpResponseRedirect("http://localhost:3000/")  # Redirect to frontend
    response.delete_cookie("sessionid")  # Ensure session cookie is cleared
    return response


