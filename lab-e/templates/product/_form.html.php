<?php
/** @var $product ?\App\Model\Product */
?>

<div class="form-group">
    <label for="name">Name</label>
    <input type="text" id="name" name="product[name]" value="<?= $product ? $product->getName() : '' ?>">
</div>

<div class="form-group">
    <label for="price">Price</label>
    <input type="number" id="price" name="product[price]" step="0.01" min="0" required value="<?= $product ? $product->getPrice() : '' ?>">
</div>

<div class="form-group">
    <label for="description">Description</label>
    <textarea id="description" name="product[description]"><?= $product ? $product->getDescription() : '' ?></textarea>
</div>

<div class="form-group">
    <label></label>
    <input type="submit" value="Submit">
</div>