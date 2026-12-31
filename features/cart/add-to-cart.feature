# Every scenario adds products, so all are @local-only: after a few add-to-cart calls the store's bot protection
# blocks the CI runner. CI skips @local-only.
@KAN-7 @cart @local-only
Feature: KAN-7 · Add product to cart

  @smoke
  Scenario: adding a product to an empty cart updates the counter and the cart preview
    Given I am on the "Grey jacket" product page
    And the header cart counter shows 0
    When I add the product to the cart
    Then the header cart counter shows 1
    When I reload the page
    And I open the cart preview
    Then the cart preview lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |

  # KAN-19: the cart preview stays empty after Add to Cart until the page is reloaded
  @fail
  Scenario: the cart preview lists the added product right away, without a page load
    Given I am on the "Grey jacket" product page
    When I add the product to the cart
    Then the header cart counter shows 1
    When I open the cart preview
    Then the cart preview lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |

  @smoke
  Scenario: adding the same product again raises its quantity instead of adding a line
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
      | Grey jacket |
    Then the header cart counter shows 2
    When I open the cart page
    And I open the cart preview
    Then the cart preview lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 2        | £110.00 |
    And the cart lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 2        | £110.00 |
    And the cart total is "£110.00"

  Scenario: adding a different product creates a new line and the counter shows the total quantity
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
      | Grey jacket |
      | Striped top |
    Then the header cart counter shows 3
    When I reload the page
    And I open the cart preview
    Then the cart preview lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 2        | £110.00 |
      | Striped top | £50.00 | 1        | £50.00  |

  Scenario: adding a product in a chosen size and color adds that exact variant
    Given I am on the "Noir jacket" product page
    When I choose "M" as the "Size"
    And I choose "Red" as the "Color"
    And I add the product to the cart
    Then the header cart counter shows 1
    When I reload the page
    And I open the cart preview
    Then the cart preview lists only these products:
      | product     | price  | quantity | total  |
      | Noir jacket | £60.00 | 1        | £60.00 |
    And the cart preview names the "Noir jacket" line "Noir jacket - M / Red"

  Scenario: the cart keeps its contents on other pages and after a reload
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I go to the catalog
    And I open the cart preview
    Then the header cart counter shows 1
    And the cart preview lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |
    When I reload the page
    And I open the cart preview
    Then the header cart counter shows 1
    And the cart preview lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |
