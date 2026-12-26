package com.shop.luxe.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import com.shop.luxe.model.CartItem;
import com.shop.luxe.model.Product;
import com.shop.luxe.model.Shipping;
// import com.shop.luxe.model.Shipping;
import com.shop.luxe.repository.ProductRepository;
// import com.shop.luxe.repository.ShippingRepository;
import com.shop.luxe.repository.ShippingRepository;

import jakarta.servlet.http.HttpSession;

import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class CartController {
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShippingRepository shippingRepository;

    @GetMapping({ "/cart", "/cart.html" })
    public String viewCart() {
        return "user/cart";
    }

    @PostMapping("/cart/add/{id}")
    public String addToCart(@PathVariable Integer id, @RequestParam Integer qty, HttpSession session) {
        Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        CartItem cartItem = new CartItem(product, qty, product.getPrice() * qty);
        List<CartItem> cart = (List<CartItem>) session.getAttribute("cart");
        if (cart == null) {
            cart = new ArrayList<>();
        }
        boolean isInCart = false;
        // if product already exists in cart
        for (CartItem item : cart) {
            if (item.getProduct().getId() == id) {
                item.setQuantity(
                        item.getQuantity() + qty <= item.getProduct().getCurrentStock() ? item.getQuantity() + qty
                                : item.getProduct().getCurrentStock());
                item.setSubTotal((item.getQuantity() + qty) * item.getProduct().getPrice());
                item.calculateSubTotal();
                isInCart = true;
                break;
            }
        }
        // if item not exists
        if (!isInCart) {
            cart.add(cartItem);
        }
        session.setAttribute("cart", cart);

        int cartCount = 0;
        for (CartItem c : cart) {
            cartCount += c.getQuantity();
        }
        session.setAttribute("cartCount", cartCount);

        updateCartSession(cart, session);
        return "redirect:/shop";
    }

    // @PostMapping("/cart/update")
    // @ResponseBody
    // public Map<String, Object> updateQty(
    // @RequestParam int index,
    // @RequestParam int change,
    // HttpSession session) {

    // List<CartItem> cart = (List<CartItem>) session.getAttribute("cart");

    // Map<String, Object> result = new HashMap<>();

    // if (cart == null || index < 0 || index >= cart.size()) {
    // result.put("success", false);
    // result.put("message", "Cart item not found.");
    // return result;
    // }

    // CartItem item = cart.get(index);

    // int newQty = item.getQuantity() + change;
    // int maxStock = item.getProduct().getCurrentStock();

    // if (newQty < 1) {
    // result.put("success", false);
    // result.put("message", "Minimum quantity is 1.");
    // return result;
    // }

    // if (newQty > maxStock) {
    // result.put("success", false);
    // result.put("message", "Only " + maxStock + " item(s) available.");
    // return result;
    // }

    // item.setQuantity(newQty);
    // item.calculateSubTotal();

    // updateCartSession(cart, session);

    // result.put("success", true);
    // result.put("message", "Cart updated successfully.");

    // return result;
    // }

    // fetch() = JavaScript communicates with the backend.
    // - @PostMapping() = Spring Boot receives POST requests.
    // - @ResponseBody = Spring Boot returns data instead of rendering a Thymeleaf
    // page.
    @PostMapping("/cart/update")

    @ResponseBody
    public void updateQty(
            @RequestParam int index,
            @RequestParam int change,
            HttpSession session) {

        List<CartItem> cart = (List<CartItem>) session.getAttribute("cart");

        if (cart == null || index < 0 || index >= cart.size()) {
            return;
        }

        CartItem item = cart.get(index);

        int newQty = item.getQuantity() + change;
        int maxStock = item.getProduct().getCurrentStock();

        if (newQty < 1 || newQty > maxStock) {
            return;
        }

        item.setQuantity(newQty);
        item.calculateSubTotal();

        updateCartSession(cart, session);
    }

    @PostMapping("/cart/set")
    @ResponseBody
    public void setQty(
            @RequestParam int index,
            @RequestParam int qty,
            HttpSession session) {

        List<CartItem> cart = (List<CartItem>) session.getAttribute("cart");

        if (cart == null || index < 0 || index >= cart.size()) {
            return;
        }

        CartItem item = cart.get(index);

        int maxStock = item.getProduct().getCurrentStock();

        if (qty < 1 || qty > maxStock) {
            return;
        }

        item.setQuantity(qty);
        item.calculateSubTotal();

        updateCartSession(cart, session);
    }

    private void updateCartSession(List<CartItem> cart, HttpSession session) {

        int cartCount = 0;
        double cartValue = 0;
        double tax = 0;
        double total = 0;

        for (CartItem item : cart) {

            cartCount += item.getQuantity();

            cartValue += item.getProduct().getPrice()
                    * item.getQuantity();

        }
        tax = cartValue * 0.01;
        total = cartValue + tax;

        session.setAttribute("cartCount", cartCount);
        session.setAttribute("cartValue", cartValue);
        session.setAttribute("tax", tax);
        session.setAttribute("total", total);
    }

    @PostMapping("/cart/remove")
    public String removeItem(@RequestParam int index, HttpSession session) {
        List<CartItem> cart = (List<CartItem>) session.getAttribute("cart");
        if (cart != null && index < cart.size()) {
            cart.remove(index);
        }

        int cartCount = 0;
        double cartValue = 0;
        double tax = 0;
        double total = 0;
        for (CartItem item : cart) {
            cartCount += item.getQuantity();
            cartValue += item.getProduct().getPrice()
                    * item.getQuantity();
        }
        tax = cartValue * 0.05;
        total = cartValue + tax;

        session.setAttribute("cartCount", cartCount);
        session.setAttribute("cartValue", cartValue);
        session.setAttribute("tax", tax);
        session.setAttribute("total", total);

        return "redirect:/cart";
    }

    @PostMapping("/cart/ship")
    public String selectShip(@RequestParam int id, HttpSession session) {
        // System.out.println(id);
        Shipping ship = shippingRepository.findById(id).orElseThrow();
        session.setAttribute("shipPrice", ship.getFee());
        session.setAttribute("shipId", ship.getId());
        return "redirect:/cart";
    }
}
