package com.shop.luxe.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CartItem {
    private Product product;
    private int quantity;
    private double subTotal;
    
    public void calculateSubTotal(){
        this.subTotal=product.getPrice()*quantity;
    }
}
