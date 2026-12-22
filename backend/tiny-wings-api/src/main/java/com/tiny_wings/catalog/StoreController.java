package com.tiny_wings.catalog;

import com.tiny_wings.catalog.dto.AddWishlistRequest;
import com.tiny_wings.catalog.dto.CategoryDto;
import com.tiny_wings.catalog.dto.ProductDto;
import com.tiny_wings.catalog.dto.RetailerDto;
import com.tiny_wings.catalog.dto.WishlistItemDto;
import com.tiny_wings.common.response.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/store")
public class StoreController {

    private final StoreCatalogService catalogService;

    public StoreController(StoreCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryDto>> listCategories() {
        return ApiResponse.ok(catalogService.listActiveCategories());
    }

    @GetMapping("/retailers")
    public ApiResponse<List<RetailerDto>> listRetailers() {
        return ApiResponse.ok(catalogService.listEnabledRetailers());
    }

    @GetMapping("/products")
    public ApiResponse<List<ProductDto>> listProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String retailer,
            @RequestParam(required = false) String ageStage,
            @RequestParam(required = false) String q
    ) {
        return ApiResponse.ok(catalogService.searchProducts(category, retailer, ageStage, q));
    }

    @GetMapping("/products/{slug}")
    public ApiResponse<ProductDto> getProduct(@PathVariable String slug) {
        return ApiResponse.ok(catalogService.getVisibleProductBySlug(slug));
    }

    @GetMapping("/wishlist")
    public ApiResponse<List<WishlistItemDto>> listWishlist() {
        return ApiResponse.ok(catalogService.listWishlist());
    }

    @PostMapping("/wishlist")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<WishlistItemDto> addToWishlist(@Valid @RequestBody AddWishlistRequest request) {
        return ApiResponse.ok("Saved to wishlist", catalogService.addToWishlist(request));
    }

    @DeleteMapping("/wishlist/{productId}")
    public ApiResponse<Void> removeFromWishlist(@PathVariable Long productId) {
        catalogService.removeFromWishlist(productId);
        return ApiResponse.ok("Removed from wishlist", null);
    }
}
