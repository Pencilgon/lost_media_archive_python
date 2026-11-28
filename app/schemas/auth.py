from pydantic import BaseModel, Field, ConfigDict


class UserSignup(BaseModel):
    username: str = Field(
        min_length=3,
        max_length=50,
    )

    password: str = Field(
        min_length=8,
        max_length=128,
    )


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UsernameUpdate(BaseModel):
    username: str = Field(
        min_length=3,
        max_length=50,
    )


class PasswordUpdate(BaseModel):
    current_password: str

    new_password: str = Field(
        min_length=8,
        max_length=128,
    )