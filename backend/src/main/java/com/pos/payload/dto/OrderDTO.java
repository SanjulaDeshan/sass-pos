package com.pos.payload.dto;

import com.pos.domain.PaymentType;
import com.pos.model.Customer;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderDTO {

    private Long id;

    private Double totalAmount;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private Long storeId;
    private Long customerId;

    private UserDto cashier;

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties("store")
    private Customer customer;

    private PaymentType paymentType;

    /**
     * When paymentType is CARD, set after Stripe confirms payment (for saving and
     * refunds).
     */
    private String stripePaymentIntentId;

    private List<OrderItemDTO> items;
}
