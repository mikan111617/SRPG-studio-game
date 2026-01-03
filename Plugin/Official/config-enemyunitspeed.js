
/*--------------------------------------------------------------------------
  
  コンフィグ画面に「敵ユニットスピード」という項目を追加します。
  
  使用方法:
  データ設定/コンフィグ/スクリプト/環境パラメータに
  {enemyUnitSpeed: 1}のように設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/21 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ConfigWindow._configureConfigItem;
ConfigWindow._configureConfigItem = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.insertObject(ConfigItem.EnemyUnitSpeed, 8);
};

ConfigItem.EnemyUnitSpeed = defineObject(BaseConfigtItem,
{
	selectFlag: function(index) {
		root.getExternalData().env.enemyUnitSpeed = index;
	},
	
	getFlagValue: function() {
		if (typeof root.getExternalData().env.enemyUnitSpeed !== 'number') {
			return 1;
		}
	
		return root.getExternalData().env.enemyUnitSpeed;
	},
	
	getFlagCount: function() {
		return 3;
	},
	
	getConfigItemTitle: function() {
		return '敵ユニットスピード';
	},
	
	getConfigItemDescription: function() {
		return '敵ユニットが移動する速度を決定します';
	},
	
	getObjectArray: function() {
		return [StringTable.Speed_High, StringTable.Speed_Normal, StringTable.Speed_Low];
	}
}
);

var alias2 = SimulateMove._getSpeedType;
SimulateMove._getSpeedType = function() {
	var n, speedType;
	
	if (root.getCurrentSession().getTurnType() === TurnType.PLAYER) {
		return alias2.call(this);
	}
	
	n = root.getExternalData().env.enemyUnitSpeed;
	if (n === 0) {
		speedType = SpeedType.HIGH;
	}
	else if (n === 1) {
		speedType = SpeedType.NORMAL;
	}
	else {
		speedType = SpeedType.LOW;
	}
	
	return speedType;
};

})();
