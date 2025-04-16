from django.contrib.auth import (get_user_model, authenticate,)
from rest_framework import serializers
from django.utils.translation import gettext as _
from allauth.socialaccount.models import SocialAccount
from allauth.socialaccount.helpers import complete_social_login
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import get_user_model
from google.oauth2 import id_token
from google.auth.transport import requests



class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = get_user_model()
        fields = ['email', 'password', 'name']
        extra_kwargs = {'password': {'write_only': True, 'min_length':5}}

    def create(self, validated_data):

        return get_user_model().objects.create_user(**validated_data)
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password',None)
        user = super().update(instance, validated_data)

        if password:
            user.set_password(password)
            user.save()

        return user
    
    
class AuthTokenSerializer(serializers.Serializer):
    email= serializers.EmailField()
    password = serializers.CharField(
        style={'input_type':'password'},
        trim_whitespace=False,
    )

    def validate(self, attrs):
        email= attrs.get('email')
        password = attrs.get('password')
        user = authenticate(
            request = self.context.get('request'),
            username=email,
            password=password,
        )
        if not user:
            msg = _('Unable to authenticate with provided credentials.')
            raise serializers.ValidationError(msg, code='authorization')
        
        attrs['user']= user
        return attrs
    

class GoogleAuthSerializer(serializers.Serializer):
    token = serializers.CharField()

    def validate(self, attrs):
        token = attrs.get('token')
        CLIENT_ID = "your-google-client-id.apps.googleusercontent.com"  

        try:
            # Verify the Google token
            idinfo = id_token.verify_oauth2_token(token, requests.Request(), CLIENT_ID)
            email = idinfo.get('email')
            name = idinfo.get('name')
        except ValueError:
            raise AuthenticationFailed('Invalid or expired token.')

        if not email:
            raise AuthenticationFailed('Email not available in token.')

        # Retrieve or create user in your custom user model
        User = get_user_model()
        user, created = User.objects.get_or_create(email=email, defaults={'name': name})

        # Return the user in the validated data
        attrs['user'] = user
        return attrs