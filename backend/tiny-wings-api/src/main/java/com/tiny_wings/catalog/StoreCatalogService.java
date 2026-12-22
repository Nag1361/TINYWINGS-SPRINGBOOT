package com.tiny_wings.catalog;

import com.tiny_wings.catalog.dto.AddWishlistRequest;
import com.tiny_wings.catalog.dto.CategoryDto;
import com.tiny_wings.catalog.dto.ProductDto;
import com.tiny_wings.catalog.dto.RetailerDto;
import com.tiny_wings.catalog.dto.WishlistItemDto;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentRepository;
import com.tiny_wings.security.SecurityUtils;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StoreCatalogService {

    private final ProductCategoryRepository categoryRepository;
    private final RetailerRepository retailerRepository;
    private final CuratedProductRepository productRepository;
    private final WishlistItemRepository wishlistRepository;
    private final ParentRepository parentRepository;

    public StoreCatalogService(
            ProductCategoryRepository categoryRepository,
            RetailerRepository retailerRepository,
            CuratedProductRepository productRepository,
            WishlistItemRepository wishlistRepository,
            ParentRepository parentRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.retailerRepository = retailerRepository;
        this.productRepository = productRepository;
        this.wishlistRepository = wishlistRepository;
        this.parentRepository = parentRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> listActiveCategories() {
        return categoryRepository.findAllByActiveTrueOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(StoreCatalogService::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RetailerDto> listEnabledRetailers() {
        return retailerRepository.findAllByEnabledTrueOrderByNameAsc()
                .stream()
                .map(StoreCatalogService::toRetailerDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> searchProducts(String categorySlug, String retailerCode, String ageStage, String query) {
        String catFilter = normalize(categorySlug);
        String retFilter = normalize(retailerCode);
        String ageFilter = normalize(ageStage);
        String qFilter = normalize(query);

        return productRepository.findAllStoreVisible().stream()
                .filter(p -> catFilter == null || p.getCategory().getSlug().equalsIgnoreCase(catFilter))
                .filter(p -> retFilter == null || p.getRetailer().getCode().equalsIgnoreCase(retFilter))
                .filter(p -> ageFilter == null || p.getAgeStageTag().equalsIgnoreCase(ageFilter))
                .filter(p -> qFilter == null
                        || p.getTitle().toLowerCase(Locale.ROOT).contains(qFilter)
                        || (p.getBrandName() != null && p.getBrandName().toLowerCase(Locale.ROOT).contains(qFilter))
                        || p.getSummary().toLowerCase(Locale.ROOT).contains(qFilter))
                .map(StoreCatalogService::toProductDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getVisibleProductBySlug(String slug) {
        CuratedProduct product = productRepository.findVisibleBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Curated product not found"));
        return toProductDto(product);
    }

    @Transactional(readOnly = true)
    public List<WishlistItemDto> listWishlist() {
        Long parentId = SecurityUtils.currentParentId();
        return wishlistRepository.findAllByParentIdWithProduct(parentId).stream()
                .filter(item -> item.getProduct().isActive()
                        && item.getProduct().getCategory().isActive()
                        && item.getProduct().getRetailer().isEnabled())
                .map(item -> new WishlistItemDto(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getNotes(),
                        item.getCreatedAt(),
                        toProductDto(item.getProduct())
                ))
                .toList();
    }

    @Transactional
    public WishlistItemDto addToWishlist(AddWishlistRequest request) {
        Long parentId = SecurityUtils.currentParentId();
        Parent parent = parentRepository.findById(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent profile not found"));

        CuratedProduct product = productRepository.findByIdWithRelations(request.productId())
                .filter(p -> p.isActive() && p.getCategory().isActive() && p.getRetailer().isEnabled())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        WishlistItem item = wishlistRepository.findByParentIdAndProductId(parentId, product.getId())
                .orElseGet(() -> {
                    WishlistItem fresh = new WishlistItem();
                    fresh.setParent(parent);
                    fresh.setProduct(product);
                    return fresh;
                });
        item.setNotes(request.notes() == null ? null : request.notes().trim());
        WishlistItem saved = wishlistRepository.save(item);

        return new WishlistItemDto(
                saved.getId(),
                product.getId(),
                saved.getNotes(),
                saved.getCreatedAt(),
                toProductDto(product)
        );
    }

    @Transactional
    public void removeFromWishlist(Long productId) {
        Long parentId = SecurityUtils.currentParentId();
        WishlistItem item = wishlistRepository.findByParentIdAndProductId(parentId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        wishlistRepository.delete(item);
    }

    public static CategoryDto toCategoryDto(ProductCategory c) {
        return new CategoryDto(
                c.getId(),
                c.getSlug(),
                c.getName(),
                c.getDescription(),
                c.getAgeStageTag(),
                c.getDisplayOrder(),
                c.isActive()
        );
    }

    public static RetailerDto toRetailerDto(Retailer r) {
        return new RetailerDto(
                r.getId(),
                r.getCode(),
                r.getName(),
                r.getAllowedDomains(),
                r.getAffiliateDisclosure(),
                r.isEnabled()
        );
    }

    public static ProductDto toProductDto(CuratedProduct p) {
        return new ProductDto(
                p.getId(),
                p.getSlug(),
                p.getTitle(),
                p.getBrandName(),
                p.getAgeStageTag(),
                p.getSummary(),
                p.getSafetyNotes(),
                p.getEditorialBadge(),
                p.getExternalUrl(),
                p.isAffiliateTagged(),
                p.isFeatured(),
                p.isActive(),
                p.getCategory().getId(),
                p.getCategory().getSlug(),
                p.getCategory().getName(),
                p.getRetailer().getId(),
                p.getRetailer().getCode(),
                p.getRetailer().getName(),
                p.getRetailer().getAffiliateDisclosure(),
                p.getUpdatedAt()
        );
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }
}
