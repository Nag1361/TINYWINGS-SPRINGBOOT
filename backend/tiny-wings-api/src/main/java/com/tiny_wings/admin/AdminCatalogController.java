package com.tiny_wings.admin;

import com.tiny_wings.catalog.AdminCatalogService;
import com.tiny_wings.catalog.dto.*;
import com.tiny_wings.common.response.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/catalog")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCatalogController {
    private final AdminCatalogService catalog;

    public AdminCatalogController(AdminCatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/products")
    public ApiResponse<List<ProductDto>> products() {
        return ApiResponse.ok(catalog.listAllProducts());
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProductDto> createProduct(@Valid @RequestBody ProductUpsertRequest body) {
        return ApiResponse.ok(catalog.createProduct(body));
    }

    // Archive with active=false so existing wishlist references survive.
    @PutMapping("/products/{id}")
    public ApiResponse<ProductDto> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductUpsertRequest body) {
        return ApiResponse.ok(catalog.updateProduct(id, body));
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryDto>> categories() {
        return ApiResponse.ok(catalog.listAllCategories());
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CategoryDto> createCategory(@Valid @RequestBody CategoryUpsertRequest body) {
        return ApiResponse.ok(catalog.createCategory(body));
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<CategoryDto> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryUpsertRequest body) {
        return ApiResponse.ok(catalog.updateCategory(id, body));
    }

    @GetMapping("/retailers")
    public ApiResponse<List<RetailerDto>> retailers() {
        return ApiResponse.ok(catalog.listAllRetailers());
    }

    @PutMapping("/retailers/{id}")
    public ApiResponse<RetailerDto> updateRetailer(@PathVariable Long id, @Valid @RequestBody RetailerUpdateRequest body) {
        return ApiResponse.ok(catalog.updateRetailer(id, body));
    }
}
