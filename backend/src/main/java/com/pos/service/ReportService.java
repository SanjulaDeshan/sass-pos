package com.pos.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface ReportService {
    List<Map<String, Object>> getPMixReport(Long storeId, LocalDateTime startDate, LocalDateTime endDate);
    Map<String, Object> getSalesSummary(Long storeId, LocalDateTime startDate, LocalDateTime endDate);
}
