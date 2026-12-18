package com.superapp.webwatch.service;

import com.superapp.webwatch.dto.WebsiteSummaryResponse;
import java.util.List;

/**
 * Business contract for querying monitored websites and their latest crawl state.
 */
public interface WebsiteService {

    List<WebsiteSummaryResponse> getActiveWebsites();
}
