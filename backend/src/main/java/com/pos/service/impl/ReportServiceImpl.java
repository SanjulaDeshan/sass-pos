package com.pos.service.impl;

import com.pos.model.Order;
import com.pos.model.OrderItem;
import com.pos.repository.OrderRepository;
import com.pos.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final OrderRepository orderRepository;

    @Override
    public List<Map<String, Object>> getPMixReport(Long storeId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders = orderRepository.findByStoreIdAndCreatedAtBetween(storeId, startDate, endDate);
        Map<String, Long> productQuantity = new HashMap<>();
        Map<String, Double> productRevenue = new HashMap<>();

        for (Order order : orders) {
            if (order.getItems() != null) {
                for (OrderItem item : order.getItems()) {
                    String name = item.getProduct() != null ? item.getProduct().getName() : "Unknown";
                    productQuantity.merge(name, (long) item.getQuantity(), Long::sum);
                    double itemTotal = item.getQuantity() * (item.getPrice() != null ? item.getPrice() : 0);
                    productRevenue.merge(name, itemTotal, Double::sum);
                }
            }
        }

        List<Map<String, Object>> report = new ArrayList<>();
        productQuantity.forEach((name, qty) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", name);
            row.put("quantitySold", qty);
            row.put("revenue", Math.round(productRevenue.getOrDefault(name, 0.0) * 100.0) / 100.0);
            report.add(row);
        });
        
        report.sort((m1, m2) -> Double.compare((Double)m2.get("revenue"), (Double)m1.get("revenue")));
        return report;
    }

    @Override
    public Map<String, Object> getSalesSummary(Long storeId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders = orderRepository.findByStoreIdAndCreatedAtBetween(storeId, startDate, endDate);
        
        double grossSales = 0.0;
        for(Order o : orders) {
            grossSales += o.getTotalAmount() != null ? o.getTotalAmount() : 0.0;
        }
        
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalOrders", orders.size());
        summary.put("grossSales", Math.round(grossSales * 100.0) / 100.0);
        summary.put("netSales", Math.round(grossSales * 100.0) / 100.0);
        summary.put("averageOrderValue", orders.isEmpty() ? 0 : Math.round((grossSales / orders.size()) * 100.0) / 100.0);
        return summary;
    }
}
