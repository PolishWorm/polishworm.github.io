create table product
(
    id integer not null
        constraint product_pk
            primary key autoincrement,
    name text not null,
    price real not null,
    description text not null
);