package com.pos.mapper;

import com.pos.model.Inventory;
import com.pos.model.Product;
import com.pos.model.Store;
import com.pos.payload.dto.InventoryDTO;

public class InventoryMapper {

    public static InventoryDTO toDTO(Inventory inventory) {
        return InventoryDTO.builder()
                .id(inventory.getId())
                .storeId(inventory.getStore() != null ? inventory.getStore().getId() : null)
                .productId(inventory.getProduct() != null ? inventory.getProduct().getId() : null)
                .product(inventory.getProduct() != null ? ProductMapper.toDTO(inventory.getProduct()) : null)
                .quantity(inventory.getQuantity())
                .lowStockThreshold(inventory.getLowStockThreshold())
                .build();
    }

    public static Inventory toEntity(InventoryDTO inventoryDTO, Store store, Product product) {
        return Inventory.builder()
                .store(store)
                .product(product)
                .quantity(inventoryDTO.getQuantity())
                .lowStockThreshold(inventoryDTO.getLowStockThreshold() != null ? inventoryDTO.getLowStockThreshold() : 10)
                .build();
    }
}
