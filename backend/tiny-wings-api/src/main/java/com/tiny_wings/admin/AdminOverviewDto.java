package com.tiny_wings.admin;

public record AdminOverviewDto(
        long totalUsers,
        long parentAccounts,
        long adminAccounts,
        long totalCategories,
        long activeRetailers,
        long totalCuratedProducts,
        long activeCuratedProducts,
        long totalWishlistSaves
) {}
