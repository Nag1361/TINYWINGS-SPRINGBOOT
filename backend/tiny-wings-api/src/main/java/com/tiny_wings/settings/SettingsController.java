package com.tiny_wings.settings;

import com.tiny_wings.auth.RefreshCookieHelper;
import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.settings.dto.SettingsDtos.AccountExportResponse;
import com.tiny_wings.settings.dto.SettingsDtos.DeleteAccountRequest;
import com.tiny_wings.settings.dto.SettingsDtos.SettingsPreferencesResponse;
import com.tiny_wings.settings.dto.SettingsDtos.UpdateSettingsPreferencesRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/settings")
public class SettingsController {

    private final SettingsService settingsService;
    private final RefreshCookieHelper refreshCookieHelper;

    public SettingsController(
            SettingsService settingsService,
            RefreshCookieHelper refreshCookieHelper
    ) {
        this.settingsService = settingsService;
        this.refreshCookieHelper = refreshCookieHelper;
    }

    @GetMapping("/preferences")
    public ResponseEntity<ApiResponse<SettingsPreferencesResponse>> getPreferences() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getPreferences()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<ApiResponse<SettingsPreferencesResponse>> updatePreferences(
            @Valid @RequestBody UpdateSettingsPreferencesRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Preferences updated",
                settingsService.updatePreferences(request)
        ));
    }

    @GetMapping("/export-data")
    public ResponseEntity<ApiResponse<AccountExportResponse>> exportData() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.exportAccountData()));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(
            @Valid @RequestBody DeleteAccountRequest request,
            HttpServletResponse response
    ) {
        settingsService.deleteAccount(request);
        refreshCookieHelper.clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.ok("Account permanently deleted", null));
    }
}
