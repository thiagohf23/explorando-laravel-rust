use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct SearchTerm {
    pub id: u64,
    pub term: String,
    #[default]
    pub hits_count: i32,
    #[default]
    pub last_results_count: i32,
    pub last_searched_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
