package com.tiny_wings.catalog;

import com.tiny_wings.common.exception.BadRequestException;
import java.net.URI;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

public final class ExternalUrlValidator {

    private ExternalUrlValidator() {
    }

    public static String validateForRetailer(String rawUrl, Retailer retailer) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new BadRequestException("External product URL is required");
        }
        String trimmed = rawUrl.trim();
        URI uri;
        try {
            uri = URI.create(trimmed);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("External product URL is malformed");
        }

        if (!"https".equalsIgnoreCase(uri.getScheme())) {
            throw new BadRequestException("External product URL must use HTTPS");
        }
        if (uri.getUserInfo() != null) {
            throw new BadRequestException("External product URL must not contain credentials");
        }
        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw new BadRequestException("External product URL must contain a valid hostname");
        }
        String normalizedHost = host.toLowerCase(Locale.ROOT);

        List<String> allowed = Arrays.stream(retailer.getAllowedDomains().split(","))
                .map(String::trim)
                .map(s -> s.toLowerCase(Locale.ROOT))
                .filter(s -> !s.isBlank())
                .toList();

        boolean domainMatched = allowed.stream().anyMatch(domain ->
                normalizedHost.equals(domain) || normalizedHost.endsWith("." + domain)
        );
        if (uri.getPort() != -1 && uri.getPort() != 443) {
            throw new BadRequestException("Please use a standard HTTPS link");
        }
        // This directory accepts direct product pages only. Do not publish search or tracking redirects.
        String path = uri.getRawPath() == null ? "" : uri.getRawPath();
        String domain = switch (retailer.getCode()) {
            case "FIRSTCRY" -> "firstcry.com";
            case "AMAZON_IN" -> "amazon.in";
            case "MYNTRA" -> "myntra.com";
            case "APOLLO_PHARMACY" -> "apollopharmacy.in";
            default -> "";
        };
        boolean directPath = switch (retailer.getCode()) {
            case "FIRSTCRY" -> path.matches("/.+/[0-9]+/product-detail/?");
            case "MYNTRA" -> path.matches("/.+/[0-9]+/buy/?");
            case "APOLLO_PHARMACY" -> path.matches("/otc/[a-zA-Z0-9_-]+/?");
            case "AMAZON_IN" -> path.matches("/(?:[^/]+/)?dp/[a-zA-Z0-9]{10}/?");
            default -> false;
        };
        if (!directPath || !(normalizedHost.equals(domain) || normalizedHost.equals("www." + domain))
                || !uri.normalize().equals(uri) || uri.getFragment() != null) {
            throw new BadRequestException("Use a direct product page on the selected retailer's main website");
        }
        if (!domainMatched) {
            throw new BadRequestException(
                    "URL domain '" + normalizedHost + "' is not in allowlisted domains for " + retailer.getName()
            );
        }

        return uri.toString();
    }
}
