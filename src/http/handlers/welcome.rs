use laravel::inertia::{self, Page, props};

#[expect(dead_code, reason = "Handler inicial do template Welcome.tsx")]
pub async fn show() -> Page {
    inertia::render("Welcome", props! { laravelVersion => laravel::VERSION })
}
