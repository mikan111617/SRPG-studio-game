
var DopingItemSelection = defineObject(BaseItemSelection,
{
}
);

var DopingItemUse = defineObject(BaseItemUse,
{
	_itemUseParent: null,
	_paramaterChangeWindow: null,
	
	enterMainUseCycle: function(itemUseParent) {
		var itemTargetInfo = itemUseParent.getItemTargetInfo();
		
		this._itemUseParent = itemUseParent;
		
		if (itemUseParent.isItemSkipMode()) {
			this.mainAction();
			return EnterResult.NOTENTER;
		}
		
		this._paramaterChangeWindow = createWindowObject(ParameterChangeWindow, this);
		this._paramaterChangeWindow.setParameterChangeData(itemTargetInfo.targetUnit, itemTargetInfo.item);
		
		return EnterResult.OK;
	},
	
	moveMainUseCycle: function() {
		if (InputControl.isSelectAction()) {
			this.mainAction();
			return MoveResult.END;
		}
		else {
			this._paramaterChangeWindow.moveWindow();
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawMainUseCycle: function() {
		var x = LayoutControl.getCenterX(-1, this._paramaterChangeWindow.getWindowWidth());
		var y = LayoutControl.getCenterY(-1, this._paramaterChangeWindow.getWindowHeight());
		
		this._paramaterChangeWindow.drawWindow(x, y);
	},
	
	mainAction: function() {
		var itemTargetInfo = this._itemUseParent.getItemTargetInfo();
		
		ParameterControl.addDoping(itemTargetInfo.targetUnit, itemTargetInfo.item);
	},
	
	getItemAnimePos: function(itemUseParent, animeData) {
		var targetUnit = itemUseParent.getItemTargetInfo().targetUnit;
		var x = LayoutControl.getPixelX(targetUnit.getMapX());
		var y = LayoutControl.getPixelY(targetUnit.getMapY());
		
		return LayoutControl.getMapAnimationPos(x, y);
	}
}
);

var DopingItemInfo = defineObject(BaseItemInfo,
{
	drawItemInfoCycle: function(x, y) {
		ItemInfoRenderer.drawKeyword(x, y, this.getItemTypeName(StringTable.ItemInfo_Doping));
		y += ItemInfoRenderer.getSpaceY();
		
		ItemInfoRenderer.drawDoping(x, y, this._item, false);
	},
	
	getInfoPartsCount: function() {
		return 1 + ItemInfoRenderer.getDopingCount(this._item, false);
	}
}
);

var DopingItemAvailability = defineObject(BaseItemAvailability,
{
}
);

var DopingItemAI = defineObject(BaseItemAI,
{
}
);
