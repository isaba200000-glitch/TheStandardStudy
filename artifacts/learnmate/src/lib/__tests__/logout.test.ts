import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clearLocalAuthArtifacts, shouldClearKeyOnLogout, type KeyValueStorage } from "../logout";

function createMemoryStorage(initial: Record<string, string>): KeyValueStorage & { dump(): Record<string, string> } {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    clear() {
      map.clear();
    },
    dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

describe("Global Logout Cleanup", () => {
  it("clears Firebase, Clerk, token, session, and user store keys while preserving UI theme/lang", () => {
    const local = createMemoryStorage({
      "firebase:authUser:AIza123:[DEFAULT]": "{\"uid\":\"u1\"}",
      "__clerk_db_jwt": "jwt-token",
      "learnova_store_v1": "{\"profile\":{\"name\":\"Alice\"}}",
      "learnova_onboarding_done_v2:u1": "1",
      "tss_free_mock_usage_v1:u1": "{\"IGCSE::4EB1\":[\"p1\"]}",
      "auth_token": "secret",
      "learnova-theme": "dark",
      "tss_ui_lang": "bn",
    });
    const session = createMemoryStorage({
      "temp_session_flag": "yes",
      "oauth_state": "abc",
    });

    assert.equal(shouldClearKeyOnLogout("firebase:authUser:x"), true);
    assert.equal(shouldClearKeyOnLogout("learnova-theme"), false);
    assert.equal(shouldClearKeyOnLogout("tss_ui_lang"), false);

    const removed = clearLocalAuthArtifacts(local, session);
    assert.ok(removed.includes("firebase:authUser:AIza123:[DEFAULT]"));
    assert.ok(removed.includes("__clerk_db_jwt"));
    assert.ok(removed.includes("learnova_store_v1"));
    assert.ok(removed.includes("tss_free_mock_usage_v1:u1"));
    assert.ok(removed.includes("auth_token"));

    const remainingLocal = local.dump();
    assert.deepEqual(remainingLocal, {
      "learnova-theme": "dark",
      "tss_ui_lang": "bn",
    });
    assert.deepEqual(session.dump(), {});
  });
});
