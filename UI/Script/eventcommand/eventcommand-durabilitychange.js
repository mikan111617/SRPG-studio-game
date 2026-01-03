
var DurabilityChangeEventCommand = defineObject(BaseEventCommand,
{
	enterEventCommandCycle: function() {
		this._prepareEventCommandMemberData();
		
		if (!this._checkEventCommand()) {
			return EnterResult.NOTENTER;
		}
		
		return this._completeEventCommandMemberData();
	},
	
	moveEventCommandCycle: function() {
		return MoveResult.END;
	},
	
	drawEventCommandCycle: function() {
	},
	
	mainEventCommand: function() {
		this._setDurability();
	},
	
	_prepareEventCommandMemberData: function() {
	},
	
	_checkEventCommand: function() {
		return this.isEventCommandContinue();
	},
	
	_completeEventCommandMemberData: function() {
		this._setDurability();
		
		return EnterResult.NOTENTER;
	},
	
	_setDurability: function() {
		var limit, limitMax;
		var eventCommandData = root.getEventCommandObject();
		var targetUnit = eventCommandData.getTargetUnit();
		var targetItem = UnitItemControl.getMatchItem(targetUnit, eventCommandData.getTargetItem());
		var durability = eventCommandData.getDurability();
		var increaseType = eventCommandData.getIncreaseValue();
		
		if (targetUnit === null || targetItem === null) {
			return;
		}
		
		limit = targetItem.getLimit();
		if (limit <= WeaponLimitValue.BROKEN) {
			limit = 0;
		}
		
		limitMax = targetItem.getLimitMax();
		
		if (increaseType === IncreaseType.INCREASE) {
			limit += durability;
		}
		else if (increaseType === IncreaseType.DECREASE) {
			limit -= durability;
		}
		else {
			limit = durability;
		}
		
		if (limit >= limitMax) {
			targetItem.setLimit(limitMax);
		}
		else if (limit <= 0) {
			// 耐久が0以下になったため削除する
			ItemControl.lostItem(targetUnit, targetItem);
		}
		else {
			targetItem.setLimit(limit);
		}
	}
}
);
