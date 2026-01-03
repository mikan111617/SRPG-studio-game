
/*--------------------------------------------------------------------------
  
  敵全体に使用できるアイテムを実装します。
    
  使用方法:
  アイテムでカスタムを選択し、キーワードにOfficial_AllDamageを設定し、
  アイテムのカスタムパラメータに{value: 10, hit:80}のように設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/10/14 call呼び出しの引数の不具合を修正
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ItemPackageControl.getCustomItemSelectionObject;
ItemPackageControl.getCustomItemSelectionObject = function(item, keyword) {
	var result = alias1.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemSelection;
	}
	
	return result;
};

var alias2 = ItemPackageControl.getCustomItemUseObject;
ItemPackageControl.getCustomItemUseObject = function(item, keyword) {
	var result = alias2.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemUse;
	}
	
	return result;
};

var alias3 = ItemPackageControl.getCustomItemInfoObject;
ItemPackageControl.getCustomItemInfoObject = function(item, keyword) {
	var result = alias3.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemInfo;
	}
	
	return result;
};

var alias4 = ItemPackageControl.getCustomItemPotencyObject;
ItemPackageControl.getCustomItemPotencyObject = function(item, keyword) {
	var result = alias4.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemPotency;
	}
	
	return result;
};

var alias5 = ItemPackageControl.getCustomItemAvailabilityObject;
ItemPackageControl.getCustomItemAvailabilityObject = function(item, keyword) {
	var result = alias5.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemAvailability;
	}
	
	return result;
};

var alias6 = ItemPackageControl.getCustomItemAIObject;
ItemPackageControl.getCustomItemAIObject = function(item, keyword) {
	var result = alias6.call(this, item, keyword);
	
	if (keyword === OriginalItem_getCustomKeyword()) {
		return OriginalItemAI;
	}
	
	return result;
};

var OriginalItemSelection = defineObject(BaseItemSelection,
{
	setFirstMode: function() {
		this._isSelection = true;
		return EnterResult.NOTENTER;
	}
}
);

var OriginalItemUse = defineObject(BaseItemUse,
{
	_dynamicEvent: null,
	
	enterMainUseCycle: function(itemUseParent) {
		var i, j, count, generator, targetUnit, list;
		var damage = 1;
		var hit = 100;
		var itemTargetInfo = itemUseParent.getItemTargetInfo();
		var filter = FilterControl.getBestFilter(itemTargetInfo.unit.getUnitType(), itemTargetInfo.item.getFilterFlag());
		var listArray =  FilterControl.getListArray(filter);
		var listCount = listArray.length;
		var aggregation = itemTargetInfo.item.getTargetAggregation();
		
		this._dynamicEvent = createObject(DynamicEvent);
		generator = this._dynamicEvent.acquireEventGenerator();
		
		if (typeof itemTargetInfo.item.custom.value === 'number') {
			damage = itemTargetInfo.item.custom.value;
		}
		
		if (typeof itemTargetInfo.item.custom.hit === 'number') {
			hit = itemTargetInfo.item.custom.hit;
		}
		
		for (i = 0; i < listCount; i++) {
			list = listArray[i];
			count = list.getCount();
			for (j = 0; j < count; j++) {
				targetUnit = list.getData(j);
				if (!aggregation.isCondition(targetUnit)) {
					continue;
				}
				
				generator.damageHitEx(targetUnit, itemTargetInfo.item.getItemAnime(), damage, DamageType.FIXATION, hit, {}, itemUseParent.isItemSkipMode());
			}
		}
		
		return this._dynamicEvent.executeDynamicEvent();
	},
	
	moveMainUseCycle: function() {
		return this._dynamicEvent.moveDynamicEvent();
	},
	
	drawMainUseCycle: function() {
	}
}
);

var OriginalItemInfo = defineObject(BaseItemInfo,
{
	drawItemInfoCycle: function(x, y) {
		ItemInfoRenderer.drawKeyword(x, y, this.getItemTypeName(StringTable.ItemInfo_Custom));
	},
	
	getInfoPartsCount: function() {
		return 1;
	}
}
);

var OriginalItemPotency = defineObject(BaseItemPotency,
{
}
);

var OriginalItemAvailability = defineObject(BaseItemAvailability,
{
	isUnitTypeAllowed: function(unit, targetUnit) {
		return FilterControl.isReverseUnitTypeAllowed(unit, targetUnit);
	}
}
);

var OriginalItemAI = defineObject(BaseItemAI,
{
	getItemScore: function(unit, combination) {
		return 200;
	},
	
	getUnitFilter: function(unit, item) {
		var unitType = unit.getUnitType();
		
		return FilterControl.getReverseFilter(unitType);
	}
}
);

function OriginalItem_getCustomKeyword() {
	return 'Official_AllDamage';
}

})();
