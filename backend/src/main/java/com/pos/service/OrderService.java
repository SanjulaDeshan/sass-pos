package com.pos.service;

import com.pos.domain.OrderStatus;
import com.pos.domain.PaymentType;
import com.pos.payload.dto.OrderDTO;

import java.util.List;

public interface OrderService {

    OrderDTO createOrder(OrderDTO orderDTO) throws Exception;

    OrderDTO updateOrder(Long id, OrderDTO orderDTO) throws Exception;

    OrderDTO getOrderById(Long id) throws Exception;

    List<OrderDTO> getOrdersByStore(Long storeId,
                                   Long customerId,
                                   Long cashierId,
                                   PaymentType paymentType,
                                   OrderStatus orderStatus) throws Exception;

    List<OrderDTO> getOrdersByCashier(Long cashierId);

    void deleteOrder(Long id) throws Exception;

    List<OrderDTO> getOrdersByCustomerId(Long customerId) throws Exception;

    List<OrderDTO> getTodayOrdersByStore(Long storeId) throws Exception;

    List<OrderDTO> getTop5RecentOrdersByStoreId(Long storeId) throws Exception;

}
