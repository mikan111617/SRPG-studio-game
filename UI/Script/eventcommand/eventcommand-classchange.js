
var ClassChangeMode = {
	ANIME: 0
};

var ClassChangeEventCommand = defineObject(BaseEventCommand,
{
	_targetUnit: null,
	_targetClass: null,
	_dynamicAnime: null,
	
	enterEventCommandCycle: function() {
		this._prepareEventCommandMemberData();
		
		if (!this._checkEventCommand()) {
			return EnterResult.NOTENTER;
		}
		
		return this._completeEventCommandMemberData();
	},
	
	moveEventCommandCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		if (mode === ClassChangeMode.ANIME) {
			result = this._moveAnime();
		}
		
		return result;
	},
	
	drawEventCommandCycle: function () {
		var mode = this.getCycleMode();
		
		if (mode === ClassChangeMode.ANIME) {
			this._drawAnime();
		}
	},
	
	mainEventCommand: function() {
		var count, mhpPrev, mhpNew, curHp, value;
		
		mhpPrev = ParamBonus.getMhp(this._targetUnit);
		Miscellaneous.changeClass(this._targetUnit, this._targetClass);
		mhpNew = ParamBonus.getMhp(this._targetUnit);
		
		// ユニットの最大HPでなく、現在のHPを取得
		curHp = this._targetUnit.getHp();
		
		// クラスチェンジによって増減した最大HPの差分を取得
		value = mhpNew - mhpPrev;
		if (value > 0) {
			// 増減した分だけ現在HPを増加
			this._targetUnit.setHp(curHp + value);
		}
		else if (curHp > mhpNew) {
			// 現在HPが最大HPを超過しているため、現在HPを最大HPに設定
			this._targetUnit.setHp(mhpNew);
		}
		
		// クラスチェンジした回数を増加
		count = this._targetUnit.getClassUpCount();
		this._targetUnit.setClassUpCount(count + 1);
	},
	
	_prepareEventCommandMemberData: function() {
		var eventCommandData = root.getEventCommandObject();
		
		this._targetUnit = eventCommandData.getTargetUnit();
		this._targetClass = eventCommandData.getTargetClass();
		this._dynamicAnime = createObject(DynamicAnime);
	},
	
	_checkEventCommand: function() {
		if (this._targetUnit === null || this._targetClass === null) {
			return false;
		}
		
		return this.isEventCommandContinue();
	},
	
	_completeEventCommandMemberData: function() {
		this._startHpRecoveryAnime();
		this.changeCycleMode(ClassChangeMode.ANIME);
		
		return EnterResult.OK;
	},
	
	_moveAnime: function() {
		if (this._dynamicAnime.moveDynamicAnime() !== MoveResult.CONTINUE) {
			this.mainEventCommand();
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	_drawAnime: function() {
		this._dynamicAnime.drawDynamicAnime();
	},
	
	_startHpRecoveryAnime: function() {
		var x = LayoutControl.getPixelX(this._targetUnit.getMapX());
		var y = LayoutControl.getPixelY(this._targetUnit.getMapY());
		var pos = LayoutControl.getMapAnimationPos(x, y);
		var anime = root.queryAnime('classchange');
		
		this._dynamicAnime.startDynamicAnime(anime, pos.x, pos.y);
	}
}
);
