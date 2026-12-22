package com.tiny_wings.admin;

import com.tiny_wings.catalog.CuratedProductRepository;
import com.tiny_wings.catalog.ProductCategoryRepository;
import com.tiny_wings.catalog.RetailerRepository;
import com.tiny_wings.catalog.WishlistItemRepository;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.user.UserRole;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides strictly aggregate non-PHI operational telemetry for the admin console.
 */
@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final ProductCategoryRepository categoryRepository;
    private final RetailerRepository retailerRepository;
    private final CuratedProductRepository productRepository;
    private final WishlistItemRepository wishlistRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            ProductCategoryRepository categoryRepository,
            RetailerRepository retailerRepository,
            CuratedProductRepository productRepository,
            WishlistItemRepository wishlistRepository
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.retailerRepository = retailerRepository;
        this.productRepository = productRepository;
        this.wishlistRepository = wishlistRepository;
    }

    @Transactional(readOnly = true)
    public AdminOverviewDto getOverview() {
        long totalUsers = userRepository.count();
        long adminAccounts = userRepository.countByRole(UserRole.ADMIN);
        long parentAccounts = userRepository.countByRole(UserRole.PARENT);
        return new AdminOverviewDto(
                totalUsers,
                parentAccounts,
                adminAccounts,
                categoryRepository.count(),
                retailerRepository.countByEnabledTrue(),
                productRepository.count(),
                productRepository.countByActiveTrue(),
                wishlistRepository.count()
        );
    }
}
