from pydantic import BaseModel, Field
from typing import Optional

class ProductBase(BaseModel):
    name: str
    sku: str
    price: float = Field(ge=0)
    quantity: int = Field(ge=0)

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int

    class Config:
        from_attributes = True

class CustomerBase(BaseModel):
    full_name: str
    email: str
    phone_number: str

class CustomerCreate(CustomerBase):
    pass

class Customer(CustomerBase):
    id: int

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    customer_id: int
    product_id: int
    quantity: int = Field(gt=0)

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    total_amount: float

    class Config:
        from_attributes = True
