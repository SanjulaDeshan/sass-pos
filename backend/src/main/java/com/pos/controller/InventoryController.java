package com.pos.controller;

import com.pos.payload.dto.InventoryDTO;
import com.pos.payload.response.ApiResponse;
import com.pos.service.InventoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/inventories")
@Tag(name = "Inventory", description = "Stock and inventory management")
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping
    @Operation(summary = "Create an inventory record")
    public ResponseEntity<InventoryDTO> create(@RequestBody InventoryDTO inventoryDTO) throws Exception {
        return ResponseEntity.ok(inventoryService.createInventory(inventoryDTO));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an inventory record")
    public ResponseEntity<InventoryDTO> update(
            @RequestBody InventoryDTO inventoryDTO,
            @PathVariable Long id) throws Exception {
        return ResponseEntity.ok(inventoryService.updateInventory(id, inventoryDTO));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an inventory record")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id) throws Exception {
        inventoryService.deleteInventory(id);
        ApiResponse apiResponse = new ApiResponse();
        apiResponse.setMessage("Inventory Deleted");
        return ResponseEntity.ok(apiResponse);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get inventory by ID")
    public ResponseEntity<InventoryDTO> getInventoryById(@PathVariable Long id) throws Exception {
        return ResponseEntity.ok(inventoryService.getInventoryById(id));
    }

    @GetMapping("/store/{storeId}")
    @Operation(summary = "Get all inventory for a store")
    public ResponseEntity<List<InventoryDTO>> getInventoryByStoreId(@PathVariable Long storeId) {
        return ResponseEntity.ok(inventoryService.getInventoryByStoreId(storeId));
    }

    @GetMapping("/store/{storeId}/product/{productId}")
    @Operation(summary = "Get inventory by product and store")
    public ResponseEntity<InventoryDTO> getInventoryByProductIdAndStoreId(
            @PathVariable Long storeId,
            @PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getInventoryByProductIdAndStoreId(productId, storeId));
    }

    @GetMapping("/store/{storeId}/low-stock")
    @Operation(summary = "Get low stock inventory for a store")
    public ResponseEntity<List<InventoryDTO>> getLowStockInventory(@PathVariable Long storeId) {
        return ResponseEntity.ok(inventoryService.getLowStockInventory(storeId));
    }
}
