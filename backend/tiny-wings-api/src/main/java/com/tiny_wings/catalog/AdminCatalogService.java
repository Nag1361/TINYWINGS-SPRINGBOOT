package com.tiny_wings.catalog;

import com.tiny_wings.admin.AdminAuditService;
import com.tiny_wings.catalog.dto.CategoryDto;
import com.tiny_wings.catalog.dto.CategoryUpsertRequest;
import com.tiny_wings.catalog.dto.ProductDto;
import com.tiny_wings.catalog.dto.ProductUpsertRequest;
import com.tiny_wings.catalog.dto.RetailerDto;
import com.tiny_wings.catalog.dto.RetailerUpdateRequest;
import com.tiny_wings.common.exception.ConflictException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import java.util.List;
import com.tiny_wings.common.exception.BadRequestException;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminCatalogService {

    private final ProductCategoryRepository categoryRepository;
    private final RetailerRepository retailerRepository;
    private final CuratedProductRepository productRepository;
    private final AdminAuditService auditService;

    public AdminCatalogService(
            ProductCategoryRepository categoryRepository,
            RetailerRepository retailerRepository,
            CuratedProductRepository productRepository,
            AdminAuditService auditService
    ) {
        this.categoryRepository = categoryRepository;
        this.retailerRepository = retailerRepository;
        this.productRepository = productRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> listAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(StoreCatalogService::toCategoryDto)
                .toList();
    }

    @Transactional
    public CategoryDto createCategory(CategoryUpsertRequest req) {
        String slug = slugify(req.slug());
        if (slug.isBlank()) throw new BadRequestException("Enter a category slug with letters or digits");
        if (categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("Category slug already exists: " + slug);
        }
        ProductCategory cat = new ProductCategory();
        applyCategory(cat, req, slug);
        ProductCategory saved = categoryRepository.save(cat);
        auditService.record("CREATE_CATEGORY", "ProductCategory", saved.getId(), "Created category " + saved.getName());
        return StoreCatalogService.toCategoryDto(saved);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryUpsertRequest req) {
        ProductCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        String slug = slugify(req.slug());
        if (slug.isBlank()) throw new BadRequestException("Enter a category slug with letters or digits");
        if (!cat.getSlug().equalsIgnoreCase(slug) && categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("Category slug already exists: " + slug);
        }
        applyCategory(cat, req, slug);
        ProductCategory saved = categoryRepository.save(cat);
        auditService.record("UPDATE_CATEGORY", "ProductCategory", saved.getId(), "Updated category " + saved.getName());
        return StoreCatalogService.toCategoryDto(saved);
    }

    @Transactional(readOnly = true)
    public List<RetailerDto> listAllRetailers() {
        return retailerRepository.findAllByOrderByNameAsc()
                .stream()
                .map(StoreCatalogService::toRetailerDto)
                .toList();
    }

    @Transactional
    public RetailerDto updateRetailer(Long id, RetailerUpdateRequest req) {
        Retailer retailer = retailerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Retailer not found"));
        retailer.setName(req.name().trim());
        if (!retailer.getAllowedDomains().equals(req.allowedDomains().trim())) {
            throw new BadRequestException("Retailer domains are managed by reviewed migrations");
        }
        retailer.setAffiliateDisclosure(req.affiliateDisclosure().trim());
        retailer.setEnabled(req.enabled());
        Retailer saved = retailerRepository.save(retailer);
        auditService.record("UPDATE_RETAILER", "Retailer", saved.getId(), "Updated retailer " + saved.getCode() + " enabled=" + saved.isEnabled());
        return StoreCatalogService.toRetailerDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> listAllProducts() {
        return productRepository.findAllWithRelations()
                .stream()
                .map(StoreCatalogService::toProductDto)
                .toList();
    }

    @Transactional
    public ProductDto createProduct(ProductUpsertRequest req) {
        ProductCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Retailer retailer = retailerRepository.findById(req.retailerId())
                .orElseThrow(() -> new ResourceNotFoundException("Retailer not found"));

        String validatedUrl = ExternalUrlValidator.validateForRetailer(req.externalUrl(), retailer);
        String slug = uniqueSlug(req.slug() != null && !req.slug().isBlank() ? req.slug() : req.title());

        CuratedProduct product = new CuratedProduct();
        applyProduct(product, req, category, retailer, slug, validatedUrl);
        CuratedProduct saved = productRepository.save(product);
        auditService.record("CREATE_PRODUCT", "CuratedProduct", saved.getId(), "Created product " + saved.getTitle());
        return StoreCatalogService.toProductDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductUpsertRequest req) {
        CuratedProduct product = productRepository.findByIdWithRelations(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        ProductCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Retailer retailer = retailerRepository.findById(req.retailerId())
                .orElseThrow(() -> new ResourceNotFoundException("Retailer not found"));

        String validatedUrl = ExternalUrlValidator.validateForRetailer(req.externalUrl(), retailer);
        String requestedSlug = req.slug() != null && !req.slug().isBlank() ? slugify(req.slug()) : product.getSlug();
        if (requestedSlug.isBlank()) throw new BadRequestException("Enter a product slug with letters or digits");
        if (!product.getSlug().equalsIgnoreCase(requestedSlug) && productRepository.existsBySlugIgnoreCase(requestedSlug)) {
            throw new ConflictException("Product slug already exists: " + requestedSlug);
        }

        applyProduct(product, req, category, retailer, requestedSlug, validatedUrl);
        CuratedProduct saved = productRepository.save(product);
        auditService.record("UPDATE_PRODUCT", "CuratedProduct", saved.getId(), "Updated product " + saved.getTitle());
        return StoreCatalogService.toProductDto(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        CuratedProduct product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        String title = product.getTitle();
        productRepository.delete(product);
        auditService.record("DELETE_PRODUCT", "CuratedProduct", id, "Removed product " + title);
    }

    private void applyCategory(ProductCategory cat, CategoryUpsertRequest req, String slug) {
        cat.setSlug(slug);
        cat.setName(req.name().trim());
        cat.setDescription(trimOrNull(req.description()));
        cat.setAgeStageTag(req.ageStageTag().trim());
        cat.setDisplayOrder(req.displayOrder());
        cat.setActive(req.active());
    }

    private void applyProduct(
            CuratedProduct product,
            ProductUpsertRequest req,
            ProductCategory category,
            Retailer retailer,
            String slug,
            String validatedUrl
    ) {
        product.setCategory(category);
        product.setRetailer(retailer);
        product.setSlug(slug);
        product.setTitle(req.title().trim());
        product.setBrandName(trimOrNull(req.brandName()));
        product.setAgeStageTag(req.ageStageTag().trim());
        product.setSummary(req.summary().trim());
        product.setSafetyNotes(trimOrNull(req.safetyNotes()));
        product.setEditorialBadge(trimOrNull(req.editorialBadge()));
        product.setExternalUrl(validatedUrl);
        product.setAffiliateTagged(req.affiliateTagged());
        product.setFeatured(req.featured());
        product.setActive(req.active());
    }

    private String uniqueSlug(String raw) {
        String base = slugify(raw);
        if (base.isEmpty()) base = "item";
        String candidate = base;
        int suffix = 2;
        while (productRepository.existsBySlugIgnoreCase(candidate)) {
            candidate = base + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String slugify(String raw) {
        String cleaned = raw.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return cleaned.length() > 130 ? cleaned.substring(0, 130) : cleaned;
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
