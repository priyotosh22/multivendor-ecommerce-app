package com.priyotosh.ecom_proj.Config;

import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class LiveLocationSchemaMigration implements ApplicationRunner {
    private final JdbcTemplate jdbcTemplate;

    public LiveLocationSchemaMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!tableExists()) {
            return;
        }

        dropUniqueIndexesFromRole();
        addUniqueIndexToUserId();
    }

    private boolean tableExists() {
        Integer count = jdbcTemplate.queryForObject(
                """
                        SELECT COUNT(*)
                        FROM INFORMATION_SCHEMA.TABLES
                        WHERE TABLE_SCHEMA = DATABASE()
                          AND TABLE_NAME = 'live_locations'
                        """,
                Integer.class
        );

        return count != null && count > 0;
    }

    private void dropUniqueIndexesFromRole() {
        List<String> indexNames = jdbcTemplate.queryForList(
                """
                        SELECT DISTINCT INDEX_NAME
                        FROM INFORMATION_SCHEMA.STATISTICS
                        WHERE TABLE_SCHEMA = DATABASE()
                          AND TABLE_NAME = 'live_locations'
                          AND COLUMN_NAME = 'role'
                          AND NON_UNIQUE = 0
                          AND INDEX_NAME <> 'PRIMARY'
                        """,
                String.class
        );

        for (String indexName : indexNames) {
            jdbcTemplate.execute("ALTER TABLE live_locations DROP INDEX `" + escapeIdentifier(indexName) + "`");
        }
    }

    private void addUniqueIndexToUserId() {
        Integer count = jdbcTemplate.queryForObject(
                """
                        SELECT COUNT(*)
                        FROM INFORMATION_SCHEMA.STATISTICS
                        WHERE TABLE_SCHEMA = DATABASE()
                          AND TABLE_NAME = 'live_locations'
                          AND COLUMN_NAME = 'user_id'
                          AND NON_UNIQUE = 0
                        """,
                Integer.class
        );

        if (count == null || count == 0) {
            jdbcTemplate.execute("ALTER TABLE live_locations ADD UNIQUE INDEX uk_live_locations_user_id (user_id)");
        }
    }

    private String escapeIdentifier(String identifier) {
        return identifier.replace("`", "``");
    }
}
