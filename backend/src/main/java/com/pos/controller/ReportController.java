package com.pos.controller;

import com.pos.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/reports")
@Tag(name = "Reports", description = "Endpoints for PMix, Sales Summary, etc.")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/pmix/{storeId}")
    @Operation(summary = "Get Product Mix (PMix) Report")
    public ResponseEntity<List<Map<String, Object>>> getPMixReport(
            @PathVariable Long storeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(reportService.getPMixReport(storeId, startDate, endDate));
    }

    @GetMapping("/sales-summary/{storeId}")
    @Operation(summary = "Get Sales Summary Report")
    public ResponseEntity<Map<String, Object>> getSalesSummary(
            @PathVariable Long storeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(reportService.getSalesSummary(storeId, startDate, endDate));
    }
}
